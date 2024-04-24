import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react'
import { useFormik } from 'formik'
import { initBlog } from '../../helpers/validation/FormikHelper'
import { blogMultiImgUrl, blogImgUrl, blogPostImgUrl, apiUrl, processAndAppendImage } from '../../helpers/Helpers'
import { BlogProps } from '../../helpers/Props'
import { useParams } from 'react-router-dom'
import { Loading } from '../../components/Loading/Loading'
import { BlogSchema } from '../../helpers/validation/YupSchema'
import { deleteNotify, updateNotify, frCustomeErrorNotify, errorNotify, decodeHtmlTags, encodeHtmlTags, slugGenerator } from '@mbs-dev/react-helpers'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import CardHeader from '../../components/CardHeader'
import LoadingScreen from '../../components/Loading/LoadingScreen'
import useApiRequest from '@mbs-dev/api-request'
import ReactEditor, { config } from '@mbs-dev/react-editor'


const UpdateBlog: React.FC = () => {

  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingProductData, setIsLoadingProductData] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [imageLoadingStates, setImageLoadingStates] = useState<Record<number, boolean>>({})
  const [newImagefile, setNewImageFile] = useState<File | any>(null)
  const [newMultiImage, setNewMultiImage] = useState<File | any>(null)
  const [blogs, setBlogs] = useState<BlogProps>()
  const { id } = useParams()
  const [multiImages, setMultiImages] = useState<File[]>([])
  const [imageProcessingProgress, setImageProcessingProgress] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const newFileInputRef = useRef<HTMLInputElement>(null)
  const [description, setDescription] = useState('')
  const { apiRequest } = useApiRequest()
  const editorConfig = useMemo(() => config(false, `${apiUrl}/upload-image`, blogPostImgUrl), [])

  const fetchProductData = async () => {
    try {
      setIsLoadingProductData(true)
      const response = await apiRequest({
        route: `${apiUrl}/blogs/${id}.json`,
        method: 'GET',
      })

      if (response.status === 200) {
        setValues({
          image: response.data.image,
          title: response.data.title,
          // postedBy: response.data.postedBy,
          // videoUrl: response.data.videoUrl,
        })

        setBlogs(response.data)
        if (response.data.description !== undefined) {
          setDescription(decodeHtmlTags(response.data.description))
        }
        else {
          setDescription('')
        }

        setIsLoadingProductData(false)
      } else {
        frCustomeErrorNotify()
        setIsLoadingProductData(false)
      }

    } catch {
      frCustomeErrorNotify()
      setIsLoadingProductData(false)
    }
  }

  useEffect(() => {
    fetchProductData()
  }, [])



  const formik = useFormik({
    initialValues: initBlog,
    validationSchema: BlogSchema,
    onSubmit: async (values) => {

      const formData = new FormData()
      setIsLoading(true)

      // ------- Start Images Proccesing
      if (newImagefile) {
        setIsProcessing(true)
        setImageProcessingProgress(10)

        const imagefileFieldName = 'newImageFile'
        await processAndAppendImage(newImagefile as File, formData, imagefileFieldName)

        setImageProcessingProgress(20)
      }

      if (files.length > 0) {
        setIsProcessing(true)
        const totalTasks = files.length
        let completedTasks = 0

        const imagePromises = files.map(async (file) => {
          const fieldName = "blogImages[]"
          await processAndAppendImage(file, formData, fieldName)
          completedTasks++

          const newProgressWidth = (completedTasks / totalTasks) * 90 + 10
          setImageProcessingProgress(newProgressWidth)
        })

        await Promise.all(imagePromises)
      } else {
        setImageProcessingProgress(100)
      }
      // ------- End Images Proccesing

      formData.append('title', values.title)
      // formData.append('postedBy', values.postedBy)
      formData.append('slug', slugGenerator(values.title))
      formData.append('description', encodeHtmlTags(description))
      // formData.append('videoUrl', values.videoUrl)

      try {
        const response = await apiRequest({
          route: `${apiUrl}/update-blog/${id}`,
          method: 'POST',
          data: formData
        })

        if (response.status === 200) {
          updateNotify('Produit')
          fetchProductData()
          setNewImageFile(null)
          setIsProcessing(false)
          setImageProcessingProgress(0)
          if (newFileInputRef.current) {
            newFileInputRef.current.value = ''
          }
          setFiles([])
          if (fileInputRef.current) {
            fileInputRef.current.value = ''
          }
          setIsLoading(false)
        }

      } catch {
        frCustomeErrorNotify()
        setIsLoading(false)
      }
    },
  })

  const {
    touched,
    errors,
    values,
    handleChange,
    handleBlur,
    handleSubmit,
    setValues
  } = formik

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setNewImageFile(e.target.files[0])
    }
  }

  const handleMultiImageChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    if (e.target.files && e.target.files[0]) {
      const updatedImages = [...multiImages]
      updatedImages[index] = e.target.files[0]
      setMultiImages(updatedImages)
      setNewMultiImage(e.target.files[0])
    }
  }

  const DeleteImage = async (imageId: number) => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/blog_images/${imageId}`,
        method: 'DELETE',
      })

      if (response.status === 204) {
        deleteNotify('Image')
        fetchProductData()
      }
    } catch {
      frCustomeErrorNotify()
    }
  }

  const UpdateImage = async (imageId: number, index: number) => {
    try {
      if (multiImages[index] === undefined) {
        errorNotify('Aucune image sélectionnée')
      } else {
        const formData = new FormData()
        setImageLoadingStates((prevState) => ({ ...prevState, [imageId]: true }))

        const imagefileFieldName = 'newMultiImage'
        await processAndAppendImage(newMultiImage as File, formData, imagefileFieldName)

        const response = await apiRequest({
          route: `${apiUrl}/update-blog-images/${imageId}`,
          method: 'POST',
          data: formData,
        })

        if (response.status === 200) {
          setImageLoadingStates((prevState) => ({ ...prevState, [imageId]: false }))
          updateNotify('Image')
          fetchProductData()
          setNewMultiImage(null)
        }
      }
    } catch {
      frCustomeErrorNotify()
    }
  }


  return (
    <>
      {
        isLoadingProductData ?
          <LoadingScreen />
          :
          <>
            <div className='card mb-5 mb-xl-10'>
              <CardHeader target='blog' label='Modifier Un Produit' />

              <div id='blog' className='collapse show'>
                <form onSubmit={handleSubmit} noValidate className='form'>
                  <div className='card-body border-top p-9'>

                    <div className='row mb-6'>
                      <div className='col-lg-6 col-md-6 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Title</label>
                        <input
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder='Title'
                          name='title'
                          onChange={handleChange}
                          onBlur={handleBlur}
                          value={values.title}
                        />
                        {touched.title && errors.title && (
                          <div className='fv-plugins-message-container'>
                            <div className='fv-help-block'>{errors.title}</div>
                          </div>
                        )}
                      </div>

                      {/* <div className='col-lg-6 col-md-6 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Posté par</label>

                        <input
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder='Posté par'
                          name='postedBy'
                          onChange={handleChange}
                          onBlur={handleBlur}
                          value={values.postedBy}
                        />
                        {touched.postedBy && errors.postedBy && (
                          <div className='fv-plugins-message-container'>
                            <div className='fv-help-block'>{errors.postedBy}</div>
                          </div>
                        )}
                      </div> */}
                    </div>


                    <div className="row mb-6">
                      <div className="col-lg-12 col-md-12 fv-row">
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Description</label>
                        <ReactEditor
                          config={editorConfig}
                          value={description}
                          onChange={(desc: any) => setDescription(desc)}
                        />
                      </div>
                    </div>

                    <div className='row mb-6'>
                      {/* <div className='col-lg-4 col-md-4 fv-row'>
                        <label className='col-lg-9 col-md-9 col-form-label fw-bold fs-6'>Autre Images</label>

                        <input
                          ref={fileInputRef}
                          onChange={(e: ChangeEvent<HTMLInputElement>) => {
                            const { files } = e.target
                            if (files) {
                              setFiles(Array.from(files))
                            }
                          }}
                          type="file"
                          name="blogImages"
                          accept=".png, .jpg, .jpeg, .webp"
                          className='form-control form-control-lg form-control-solid'
                          multiple
                        />
                      </div> */}

                      <div className='col-lg-4 col-md-4 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Nouveau Image</label>
                        <input
                          ref={newFileInputRef}
                          type="file"
                          name="image"
                          accept=".png, .jpg, .jpeg, .webp"
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          onChange={handleImageChange} />

                        {newImagefile ? (
                          <div className='d-flex align-items-center position-absolute'>
                            <div className='symbol symbol-70px'>
                              <img src={URL.createObjectURL(newImagefile)} alt=''
                                className='w-100 shadow rounded mt-3' style={{ height: '140px' }} />
                            </div>
                          </div>
                        ) : (
                          ''
                        )}

                      </div>

                      {/* <div className='col-lg-4 col-md-4 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Video</label>

                        <input
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder='Video'
                          name='videoUrl'
                          onChange={handleChange}
                          onBlur={handleBlur}
                          value={values.videoUrl}
                        />
                        {touched.videoUrl && errors.videoUrl && (
                          <div className='fv-plugins-message-container'>
                            <div className='fv-help-block'>{errors.videoUrl}</div>
                          </div>
                        )}
                      </div> */}

                    </div>

                    <div className="row mb-6">
                      <div className='col-lg-4 col-md-4 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>l'Image Actuelle</label>

                        <div className='d-flex align-items-center'>
                          <div className='symbolsymbol-70px old-image'>
                            <img
                              src={`${blogImgUrl}/${values.image}`}
                              className='w-100 shadow rounded' style={{ height: '140px' }}
                              alt=''
                            />
                          </div>
                        </div>

                      </div>
                    </div>

                  </div>

                  <div className='card-footer d-flex justify-content-between py-6 px-9'>
                    <div className="row w-100">
                      <div className="col-8 text-start">
                        {
                          isProcessing ?
                            <>
                              <h5 className='text-info'>Images processing... {Math.floor(imageProcessingProgress)} %</h5>
                              <div className="processing">
                                <div className="process" style={{ width: `${imageProcessingProgress}%` }}></div>
                              </div>
                            </>
                            :
                            ''
                        }
                      </div>
                      <div className="col-4 text-end">
                        <SubmitButton isLoading={isLoading} buttonLabel='Enregistrer les modifications' />
                      </div>
                    </div>
                  </div>

                </form>
              </div>
            </div>

            {
              blogs?.blogImages && blogs?.blogImages.length > 0 ?
                <div className="card mb-5 mb-xl-10">
                  <div
                    className='card-header border-0 cursor-pointer'
                    role='button'
                    data-bs-toggle='collapse'
                    data-bs-target='#sub'
                    aria-expanded='true'
                    aria-controls='sub'
                  >
                    <div className='card-title m-0'>
                      <h3 className='fw-bolder m-0'>List Des Images</h3>
                    </div>
                  </div>
                  <div id='sub' className='collapse show'>

                    <div className='card-body border-top p-9 d-flex justify-content-start flex-wrap'>

                      {
                        blogs?.blogImages.map((item, index) => {
                          return (
                            <div key={item.id}>
                              <div className="img-card shadow rounded mx-2 mb-5" >
                                <div className="edit-parent d-flex justify-content-between">
                                  <div className="delete-img" onClick={() => DeleteImage(item.id)}>
                                    <i className='bi bi-trash-fill fs-1 del-icon'></i>
                                  </div>

                                  <div className="update-img" onClick={() => UpdateImage(item.id, item.id)}>
                                    {imageLoadingStates[item.id] ? (
                                      <div className="load">
                                        <Loading />
                                      </div>
                                    ) : (
                                      <i className='bi bi-pen-fill fs-4 update-icon'></i>
                                    )}
                                  </div>
                                </div>
                                <div className="img-parent w-100">
                                  {

                                    multiImages[item.id] ?
                                      <img
                                        key={item.id}
                                        src={URL.createObjectURL(multiImages[item.id])}
                                        alt={`img-${item.id}`}
                                        className='w-100 multi-img rounded'
                                      />
                                      :
                                      <img
                                        key={item.id}
                                        src={`${blogMultiImgUrl}/${item.image}`}
                                        alt={`img-${item.id}`}
                                        className='w-100 multi-img rounded'
                                      />
                                  }

                                </div>
                                <div className="action pos-r fixed-bottom d-flex justify-content-center">
                                  <input
                                    type="file"
                                    name={`multiImage-${item.id}`}
                                    accept=".png, .jpg, .jpeg, .webp"
                                    className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                                    onChange={(e) => handleMultiImageChange(e, item.id)}
                                  />
                                </div>
                              </div>
                            </div>
                          )
                        }
                        )}

                    </div>
                  </div>
                </div>
                :
                ''
            }
          </>
      }

    </>
  )
}

export default UpdateBlog
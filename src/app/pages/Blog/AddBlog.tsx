import { ChangeEvent, FC, useMemo, useRef, useState } from 'react'
import { useFormik } from 'formik'
import { apiUrl, blogPostImgUrl, processAndAppendImage } from '../../helpers/Helpers'
import { initBlog } from '../../helpers/validation/FormikHelper'
import { BlogSchema } from '../../helpers/validation/YupSchema'
import { postNotify, frCustomeErrorNotify, encodeHtmlTags, slugGenerator, removeHtmlTags } from '@mbs-dev/react-helpers'
import CardHeader from '../../components/CardHeader'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import useApiRequest from '@mbs-dev/api-request'
import ReactEditor, { config } from '@mbs-dev/react-editor'

const AddBlog: FC = () => {

  const [isloading, setIsLoading] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const { apiRequest } = useApiRequest()
  const [imageProcessingProgress, setImageProcessingProgress] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [postPogress, setPostPogress] = useState<number>(0)
  const [isPost, setIsPost] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [description, setDescription] = useState('')

  const editorConfig = useMemo(() => config(false, `${apiUrl}/upload-image`, blogPostImgUrl), [])

  const formik = useFormik({
    initialValues: initBlog,
    validationSchema: BlogSchema,
    onSubmit: async (values) => {

      const formData = new FormData()
      setIsLoading(true)

      const slug = slugGenerator(values.title)

      // ------- Start Images Proccesing
      setIsProcessing(true)
      setImageProcessingProgress(10)
      await processAndAppendImage(values.image as unknown as File, formData, 'imageFile')
      setImageProcessingProgress(20)

      if (files.length > 0) {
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

      setIsProcessing(false)
      setImageProcessingProgress(0)
      setIsPost(true)

      formData.append('title', values.title)
      // formData.append('postedBy', values.postedBy)
      formData.append('slug', slug)
      formData.append('description', encodeHtmlTags(description))
      // formData.append('videoUrl', values.videoUrl)

      try {
        const response = await apiRequest({
          route: `${apiUrl}/blogs`,
          method: 'POST',
          data: formData
        })

        if (response.status === 201) {
          setFiles([])
          if (fileInputRef.current) {
            fileInputRef.current.value = ''
          }
          postNotify('Nouveauté')
          setIsLoading(false)
          setIsPost(false)
          setPostPogress(0)
        }


      } catch {
        frCustomeErrorNotify()
        setIsLoading(false)
      }


    },
  })

  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader label='Ajouter Un Nouveauté' target='addblog' />

      <div id='blog' className='collapse show'>
        <form onSubmit={formik.handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>

            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Title</label>

                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Title'
                  {...formik.getFieldProps('title')}
                />
                {formik.touched.title && formik.errors.title && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.title}</div>
                  </div>
                )}
              </div>

              {/* <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Posté par</label>

                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Posté par'
                  {...formik.getFieldProps('postedBy')}
                />
                {formik.touched.postedBy && formik.errors.postedBy && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.postedBy}</div>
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
              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label fw-bold fs-6'>Miniature</label>

                <input
                  type="file"
                  accept=".png, .jpg, .jpeg, .webp"
                  required
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    if (e.target.files && e.target.files[0]) {
                      formik.setFieldValue('image', e.target.files[0])
                    }
                  }}
                />
                {formik.touched.image && formik.errors.image && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.image}</div>
                  </div>
                )}
              </div>
              {/* <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label fw-bold fs-6'>Autre Images</label>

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

              {/* <div className='col-lg-4 col-md-4 fv-row d-non'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Lien de Video</label>

                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Lien du Video'
                  {...formik.getFieldProps('videoUrl')}
                />
                {formik.touched.videoUrl && formik.errors.videoUrl && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.videoUrl}</div>
                  </div>
                )}
              </div> */}
            </div>

          </div>

          <div className='card-footer d-flex justify-content-between py-6 px-9'>
            <div className="row w-100">
              <div className="col-8 text-start">
                {
                  isProcessing ?
                    <>
                      <h5 className='text-info '>Images processing... {Math.floor(imageProcessingProgress)} %</h5>
                      <div className="processing">
                        <div className="process i-process" style={{ width: `${imageProcessingProgress}%` }}></div>
                      </div>
                    </>
                    :
                    ''
                }

                {
                  isPost ?
                    <>
                      <h5 className='text-success '>Request processing... {postPogress} %</h5>
                      <div className="processing">
                        <div className="process r-process" style={{ width: `${postPogress}%` }}></div>
                      </div>
                    </>
                    :
                    ''
                }

              </div>
              <div className="col-4 text-end">
                <SubmitButton isLoading={isloading} buttonLabel='Enregistrer les modifications' />
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddBlog
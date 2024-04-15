import { useState, useEffect } from 'react'
import { useFormik } from 'formik'
import { useParams } from 'react-router-dom'
import { marqueImgUrl, marqueLogoUrl, apiUrl } from '../../helpers/Helpers'
import { updateNotify, frCustomeErrorNotify, errorNotify, slugGenerator } from '@mbs-dev/react-helpers'
import { imageCompressor } from '@mbs-dev/react-image-compressor';
import { marqueSchema } from '../../helpers/validation/YupSchema'
import { initMarque } from '../../helpers/validation/FormikHelper'
import CardHeader from '../../components/CardHeader'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import useApiRequest from '@mbs-dev/api-request'

const UpdateMarque: React.FC = () => {

  const [isloading, setIsLoading] = useState(false)
  const { id } = useParams()
  const { apiRequest } = useApiRequest()
  const [newImage, setNewImage] = useState<File>()
  const [newLogo, setNewLogo] = useState<File | null>(null)

  const fetchData = async () => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/marques/${id}.json`,
        method: 'GET',
      })

      if (response.status === 200) {
        await setValues({
          title: response.data.title,
          description: response.data.description,
          image: response.data.image,
          logo: response.data.logo
        })
      }

    } catch {
      frCustomeErrorNotify()
    }
  }
  useEffect(() => {
    fetchData()
  }, [])


  const formik = useFormik({
    initialValues: initMarque,
    validationSchema: marqueSchema,
    onSubmit: async (values) => {

      try {
        const formData = new FormData()
        setIsLoading(true)

        formData.append('title', values.title)
        formData.append('description', values.description)

        const slug = slugGenerator(values.title)

        const response = await apiRequest({
          route: `${apiUrl}/check-marque-by-sid/${id}/${slug}`,
          method: 'GET',
        })

        if (response.status === 200) {
          if (response.data.message === 'Found') {
            errorNotify('Marque déjâ exist')
            setIsLoading(false)

          } else {
            formData.append('slug', slug)

            if (newImage) {
              const compressedImage = await imageCompressor(newImage, 0.4);
              const name = newImage as File
              const filename = name.name.replace(' ', '-').slice(0, name.name.lastIndexOf('.')) + '.webp';
              formData.append('imageFile', compressedImage as File, filename)
            }

            if (newLogo) {
              const compressedImage = await imageCompressor(newLogo, 0.4);
              const name = newLogo as File
              const filename = name.name.replace(' ', '-').slice(0, name.name.lastIndexOf('.')) + '.webp';
              formData.append('logoFile', compressedImage as File, filename)
            }

            const response = await apiRequest({
              route: `${apiUrl}/update-marque/${id}`,
              method: 'POST',
              data: formData,
            })

            if (response.status === 200) {
              setIsLoading(false)
              updateNotify('Marque')
            }
          }

        } else {
          frCustomeErrorNotify()
          setIsLoading(false)
        }

      } catch {
        frCustomeErrorNotify()
        setIsLoading(false)
      }

    },
  })

  const {
    values,
    handleChange,
    handleBlur,
    handleSubmit,
    setValues
  } = formik

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setNewImage(e.target.files[0])
    }
  }

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setNewLogo(e.target.files[0])
    }
  }


  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='marque' label='Modifier Une Marque' />

      <div id='marque' className='collapse show'>
        <form onSubmit={handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>

            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Nom de marque</label>

                <input
                  type='text'
                  name='title'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Nom de marque'
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.title}
                />
                {formik.touched.title && formik.errors.title && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.title}</div>
                  </div>
                )}
              </div>
            </div>

            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Nouveau Logo</label>
                <input
                  type="file"
                  name="logo"
                  accept=".png, .jpg, .jpeg, .webp"
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  onChange={handleLogoChange} />

                {newLogo ? (
                  <div className='d-flex align-items-center'>
                    <div className='symbol symbol-70px'>
                      <img src={URL.createObjectURL(newLogo)} alt='' className='w-100 shadow mt-2' />
                    </div>
                  </div>
                ) : (
                  ''
                )}

              </div>

              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Ancienne Logo</label>

                <div className='d-flex align-items-center'>
                  <div className='symbol symbol-70px'>
                    <img
                      src={`${marqueLogoUrl}/${values.logo}`}
                      className='w-100 shadow'
                      alt=''
                    />
                  </div>
                </div>

              </div>
            </div>

            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Nouveau Image</label>
                <input
                  type="file"
                  name="image"
                  accept=".png, .jpg, .jpeg, .webp"
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  onChange={handleImageChange} />

                {newImage ? (
                  <div className='d-flex align-items-center'>
                    <div className='symbol symbol-70px'>
                      <img src={URL.createObjectURL(newImage)} alt='' className='w-100 shadow mt-2' />
                    </div>
                  </div>
                ) : (
                  ''
                )}

              </div>

              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Ancienne image</label>

                <div className='d-flex align-items-center'>
                  <div className='symbol symbol-70px'>
                    <img
                      src={`${marqueImgUrl}/${values.image}`}
                      className='w-100 shadow'
                      alt=''
                    />
                  </div>
                </div>

              </div>
            </div>

            <div className='row mb-6'>
              <div className='col-lg-12 col-md-12 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Description</label>

                <textarea
                  rows={5}
                  name='description'
                  className='form-control form-control-lg form-control-solid'
                  placeholder='Description'
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.description}
                ></textarea>
              </div>
            </div>

          </div>

          <div className='card-footer d-flex justify-content-end py-6 px-9'>
            <SubmitButton isLoading={isloading} buttonLabel='Enregistrer les modifications' />
          </div>
        </form>
      </div>
    </div>
  )
}

export default UpdateMarque
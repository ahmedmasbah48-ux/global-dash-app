import { ChangeEvent, useState } from 'react'
import { useFormik } from 'formik'
import { apiUrl, processAndAppendImage } from '../../helpers/Helpers'
import { compressAndAppendImage } from '@mbs-dev/react-image-compressor';
import { postNotify, frCustomeErrorNotify, errorNotify, slugGenerator } from '@mbs-dev/react-helpers'
import { marqueSchema } from '../../helpers/validation/YupSchema'
import { initMarque } from '../../helpers/validation/FormikHelper';
import useApiRequest from '@mbs-dev/api-request'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import CardHeader from '../../components/CardHeader'


const AddMarque: React.FC = () => {
  const { apiRequest } = useApiRequest()
  const [isloading, setIsLoading] = useState(false)

  const processAndPostData = async (formData: FormData) => {
    try {
      setIsLoading(true)
      await processAndAppendImage(formik.values.logo as unknown as File, formData, 'logoFile')
      await compressAndAppendImage(formik.values.image as unknown as File, formData, 'imageFile', 0.4)

      const response = await apiRequest({
        route: `${apiUrl}/marques`,
        method: 'POST',
        data: formData
      })


      if (response.status === 201) {
        postNotify('Marque')
        setIsLoading(false)
      }

      setIsLoading(false)


    } catch {
      frCustomeErrorNotify()
      setIsLoading(false)

    }

  }

  const formik = useFormik({
    initialValues: initMarque,
    validationSchema: marqueSchema,
    onSubmit: async (values) => {
      setIsLoading(true)

      const formData = new FormData()
      formData.append('title', values.title)
      formData.append('description', values.description)
      await compressAndAppendImage(formik.values.image as unknown as File, formData, 'imageFile', 0.4)

      const slug = slugGenerator(values.title)

      try {

        const response = await apiRequest({
          route: `${apiUrl}/check-marque-by-slug/${slug}`,
          method: 'GET',
        })

        if (response.status === 200) {
          if (response.data.message === 'Found') {
            errorNotify('Marque déjâ exist')
            setIsLoading(false)

          } else {
            formData.append('slug', slug)
            processAndPostData(formData)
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

  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='marque' label='Modifier Une Marque' />

      <div id='marque' className='collapse show'>
        <form onSubmit={formik.handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>

            <div className='row mb-6'>
              <div className='col-lg-6 col-md-12 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label required fw-bold fs-6'>Nom de marque</label>

                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Nom de marque'
                  {...formik.getFieldProps('title')}
                />
                {formik.touched.title && formik.errors.title && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.title}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-3 col-md-12 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label required fw-bold fs-6'>Logo</label>

                <input
                  type="file"
                  name="logo"
                  accept=".png, .jpg, .jpeg, .webp"
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    if (e.target.files && e.target.files[0]) {
                      formik.setFieldValue('logo', e.target.files[0])
                    }
                  }} />
                {formik.touched.logo && formik.errors.logo && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.logo}</div>
                  </div>
                )}

              </div>
              <div className='col-lg-3 col-md-12 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label required fw-bold fs-6'>Image</label>

                <input
                  type="file"
                  name="image"
                  accept=".png, .jpg, .jpeg, .webp"
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    if (e.target.files && e.target.files[0]) {
                      formik.setFieldValue('image', e.target.files[0])
                    }
                  }} />
                {formik.touched.image && formik.errors.image && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.image}</div>
                  </div>
                )}

              </div>

            </div>

            <div className='row mb-6'>

              <div className='col-lg-12 col-md-12 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label fw-bold fs-6'>Description</label>

                <textarea
                  rows={5}
                  className='form-control form-control-lg form-control-solid'
                  placeholder='Description'
                  {...formik.getFieldProps('description')}
                ></textarea>
                {formik.touched.description && formik.errors.description && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.description}</div>
                  </div>
                )}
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

export default AddMarque